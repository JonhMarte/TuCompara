# Primer mensaje para Claude Code

Este repo ya tiene `CLAUDE.md` en la raíz, que Claude Code lee solo al
arrancar — no hace falta pegarle todo el contexto de nuevo. Aun así,
para arrancar la sesión, podés usar algo como:

---

Estamos en el repo de TúCompara (leé CLAUDE.md si no lo hiciste ya).
Por ahora quiero que:

1. Revises `backend/lambda/index.js` y me digas si hay algo que
   arreglar antes de desplegarlo a AWS Lambda (manejo de errores,
   validaciones, lo que veas)
2. Prepares el proyecto para usar Serverless Framework o AWS SAM
   (el que te parezca mejor para este caso) en vez de subir el código
   a mano por la consola de AWS
3. Cuando conectemos Amazon como segunda fuente de datos, armemos el
   mismo patrón que ya existe para MercadoLibre — mismo formato de
   salida, para que el frontend no tenga que cambiar

No toques `automation/n8n/*.json` — esos se editan desde la interfaz
de n8n, no a mano. Si necesitás cambiar algo ahí, decime primero.

---

## Comandos para conectar este repo a GitHub

Este repo ya tiene `git init` y el primer commit hecho localmente.
Te faltan estos 3 pasos, que tenés que hacer vos (no puedo crear
repos en tu cuenta de GitHub):

```bash
# 1. Creá el repo vacío en github.com (botón "New repository",
#    SIN inicializarlo con README, para no generar conflictos)

# 2. Conectá tu repo local con el remoto que te dio GitHub
cd tucompara
git remote add origin https://github.com/TU-USUARIO/tucompara.git

# 3. Subí el primer commit
git branch -M main
git push -u origin main
```

De ahí en más, cada vez que Claude Code o vos hagan cambios:
```bash
git add .
git commit -m "descripción del cambio"
git push
```
