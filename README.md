# 🛡️ CyberSafe — Secure Password Manager

Aplicación web full-stack para gestión segura de contraseñas con escáner de puertos integrado.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | FastAPI (Python) |
| Base de datos | MongoDB Atlas |
| Cifrado | AES-256-GCM + PBKDF2 (600k iterations) |
| Auth | JWT (access + refresh tokens) |
| Deploy | Docker Compose |

## Características de seguridad

- **Cifrado end-to-end** de contraseñas con AES-256-GCM. El master password nunca se almacena en texto plano.
- **Bloqueo de cuenta** tras 5 intentos fallidos de login.
- **Rate limiting** en el endpoint de login (5 req/min por IP).
- **Protección SSRF** en el scanner: bloquea IPs privadas (10.x, 192.168.x, 127.x, etc.).
- **Validación de input** con Pydantic en todos los endpoints.
- **Headers de seguridad** HTTP en todas las respuestas.
- **Refresh token** automático — la sesión no se pierde por un 401 transitorio.
- **CORS** restringido a orígenes configurados via variable de entorno.

## Instalación local

### Prerrequisitos
- Docker y Docker Compose
- O: Python 3.11+ y Node.js 18+

### Con Docker (recomendado)

```bash
git clone https://github.com/tu-usuario/cybersafe.git
cd cybersafe

# Crear archivo de configuración
cp backend/.env.example backend/.env
# Edita backend/.env con tus credenciales reales

# Levantar
docker compose up --build
```

La app estará en `http://localhost`.

### Sin Docker

**Backend:**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Edita el .env
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Variables de entorno

Crea `backend/.env` basándote en `backend/.env.example`:

```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/...
SECRET_KEY=una_clave_secreta_de_al_menos_32_caracteres
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7
ALLOWED_ORIGINS=http://localhost:3000
```

> ⚠️ **Nunca subas el archivo `.env` a Git.** Está incluido en `.gitignore`.

## Estructura del proyecto

```
CyberSafe/
├── backend/
│   ├── app/
│   │   ├── routes/       # auth, passwords, scanner
│   │   ├── services/     # crypto, auth helpers
│   │   ├── models/       # Pydantic schemas
│   │   ├── core/         # JWT dependency
│   │   ├── db/           # MongoDB connection
│   │   ├── config.py     # Settings (pydantic-settings)
│   │   └── main.py       # FastAPI app + middlewares
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── pages/        # Login, Register, Dashboard, Vault, Scanner, Logs, Settings
│       ├── components/   # Layout, Navbar, Sidebar, UI
│       └── services/     # api.js, auth.js
├── docker-compose.yml
└── .gitignore
```

## API endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/login` | Login (rate limited) |
| POST | `/api/auth/refresh` | Renovar access token |
| GET | `/api/passwords/` | Listar entradas del vault |
| POST | `/api/passwords/` | Guardar nueva contraseña |
| POST | `/api/passwords/{id}/reveal` | Descifrar contraseña |
| DELETE | `/api/passwords/{id}` | Eliminar entrada |
| POST | `/api/scanner/` | Escanear puertos |
| GET | `/api/scanner/logs` | Historial de escaneos |

## Uso del escáner de puertos

El escáner acepta IPs públicas o dominios. **Las IPs privadas están bloqueadas** por diseño (protección SSRF):

✅ `8.8.8.8`, `example.com`  
❌ `192.168.x.x`, `10.x.x.x`, `127.0.0.1`, `localhost`

Solo escanea hosts que sean de tu propiedad o sobre los que tengas autorización explícita.

---

Desarrollado con fines educativos.
