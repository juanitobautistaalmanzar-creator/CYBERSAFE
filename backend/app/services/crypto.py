import os, base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

def derive_key(master_password: str, salt: bytes) -> bytes:
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=600_000)
    return kdf.derive(master_password.encode())

def encrypt(data: str, master_password: str) -> dict:
    salt, nonce = os.urandom(16), os.urandom(12)
    key = derive_key(master_password, salt)
    ct = AESGCM(key).encrypt(nonce, data.encode(), None)
    return {
        "ciphertext": base64.b64encode(ct).decode(),
        "salt": base64.b64encode(salt).decode(),
        "nonce": base64.b64encode(nonce).decode()
    }

def decrypt(encrypted: dict, master_password: str) -> str:
    salt  = base64.b64decode(encrypted["salt"])
    nonce = base64.b64decode(encrypted["nonce"])
    ct    = base64.b64decode(encrypted["ciphertext"])
    key   = derive_key(master_password, salt)
    return AESGCM(key).decrypt(nonce, ct, None).decode()