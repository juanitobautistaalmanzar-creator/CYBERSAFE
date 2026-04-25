import socket
import ipaddress
import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, validator
from datetime import datetime
from app.db.mongo import logs_col
from app.core.dependencies import get_current_user

router = APIRouter()

COMMON_PORTS = {
    21: "FTP", 22: "SSH", 23: "Telnet", 25: "SMTP",
    53: "DNS", 80: "HTTP", 443: "HTTPS", 3306: "MySQL",
    5432: "PostgreSQL", 6379: "Redis", 27017: "MongoDB"
}

BLOCKED_RANGES = [
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.168.0.0/16"),
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("169.254.0.0/16"),
    ipaddress.ip_network("::1/128"),
    ipaddress.ip_network("fc00::/7"),
]

def is_private_or_reserved(target: str) -> bool:
    local_names = {"localhost", "localhost.localdomain"}
    if target.lower() in local_names:
        return True
    try:
        ip = ipaddress.ip_address(target)
        return any(ip in net for net in BLOCKED_RANGES)
    except ValueError:
        try:
            resolved = socket.gethostbyname(target)
            ip = ipaddress.ip_address(resolved)
            return any(ip in net for net in BLOCKED_RANGES)
        except Exception:
            return True

def is_valid_target(target: str) -> bool:
    try:
        ipaddress.ip_address(target)
        return True
    except ValueError:
        pass
    hostname_re = re.compile(r"^(?!-)[A-Z\d\-]{1,63}(?<!-)$", re.IGNORECASE)
    parts = target.split(".")
    if len(parts) < 2 or len(target) > 253:
        return False
    return all(hostname_re.match(p) for p in parts)


class ScanRequest(BaseModel):
    target: str
    ports: list[int] = list(COMMON_PORTS.keys())

    @validator("target")
    def validate_target(cls, v):
        v = v.strip()
        if not v:
            raise ValueError("Target no puede estar vacío")
        if len(v) > 253:
            raise ValueError("Target demasiado largo")
        if not is_valid_target(v):
            raise ValueError("Formato de target inválido")
        return v

    @validator("ports")
    def validate_ports(cls, v):
        if not v:
            raise ValueError("Debes especificar al menos un puerto")
        if len(v) > 100:
            raise ValueError("Máximo 100 puertos por escaneo")
        for p in v:
            if not (1 <= p <= 65535):
                raise ValueError(f"Puerto inválido: {p}")
        return list(set(v))


@router.post("/")
def scan_ports(req: ScanRequest, current_user: dict = Depends(get_current_user)):
    if is_private_or_reserved(req.target):
        raise HTTPException(400, "No se permite escanear IPs privadas o reservadas.")

    results = []
    for port in req.ports:
        try:
            with socket.create_connection((req.target, port), timeout=0.8):
                results.append({"port": port, "status": "open", "service": COMMON_PORTS.get(port, "unknown")})
        except (ConnectionRefusedError, OSError):
            results.append({"port": port, "status": "closed", "service": COMMON_PORTS.get(port, "unknown")})

    logs_col.insert_one({
        "user_id": str(current_user["_id"]),
        "target": req.target,
        "ports_scanned": len(req.ports),
        "open_ports": sum(1 for r in results if r["status"] == "open"),
        "timestamp": datetime.utcnow()
    })

    return {"target": req.target, "results": results}


@router.get("/logs")
def scan_logs(current_user: dict = Depends(get_current_user)):
    logs = logs_col.find({"user_id": str(current_user["_id"])}).sort("timestamp", -1).limit(50)
    return [{"target": l["target"], "ports": l["ports_scanned"], "open": l["open_ports"], "date": str(l["timestamp"])} for l in logs]
