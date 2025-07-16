# 🚀 DEPLOYMENT GUIDE - OCR PRISMA

## 🎯 **OPCIONES DE DEPLOYMENT PARA TU JEFE**

### **OPCIÓN 1: RAILWAY (Recomendado - Más Simple)**

#### ✅ **Ventajas:**
- Deploy en 1 click desde GitHub
- URL pública instantánea
- SSL automático (HTTPS)
- Logs en tiempo real

#### 🔧 **Pasos:**
1. **Subir a GitHub:**
   ```bash
   git init
   git add .
   git commit -m "OCR PRISMA - Version completa"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/ocrprisma.git
   git push -u origin main
   ```

2. **Deploy en Railway:**
   - Ir a https://railway.app
   - "Login with GitHub"
   - "New Project" → "Deploy from GitHub repo"
   - Seleccionar el repositorio `ocrprisma`
   - **Settings:** 
     - Build Command: `npm run install-all && npm run build`
     - Start Command: `npm run start`
     - Port: `5002`

3. **Variables de Entorno:**
   ```
   NODE_ENV=production
   PORT=5002
   ```

4. **Resultado:**
   ```
   URL: https://ocrprisma-production.up.railway.app
   ```

---

### **OPCIÓN 2: RENDER (Mejor para PDFs)**

#### ✅ **Ventajas:**
- Soporte Docker (incluye Poppler)
- PDFs funcionarán 100%
- Free tier generoso

#### 🔧 **Pasos:**
1. Crear cuenta en https://render.com
2. "New Web Service" → Connect GitHub
3. **Configuración:**
   - Environment: `Docker`
   - Dockerfile: `./Dockerfile` (ya creado)
   - Auto-deploy: `Yes`

#### 📄 **PDFs Garantizados:**
El Dockerfile incluye Poppler, así que los PDFs funcionarán perfectamente.

---

### **OPCIÓN 3: VERCEL (Solo Imágenes)**

#### ⚠️ **Limitación:**
- No soporta binarios como Poppler
- **Solo procesará imágenes** (JPG, PNG, GIF)
- Pero es súper rápido para deploy

#### 🔧 **Deploy:**
```bash
npm install -g vercel
vercel --prod
```

---

## 🎯 **RECOMENDACIÓN FINAL**

### **Para tu jefe (usuario no técnico):**

**USAR RAILWAY** porque:
- ✅ Setup en 5 minutos
- ✅ URL simple para compartir
- ✅ No requiere conocimientos técnicos
- ✅ Mantenimiento automático

### **Secuencia de deploy:**
1. Push a GitHub (5 min)
2. Deploy en Railway (3 min)  
3. Enviar URL al jefe (1 min)

**Total: 10 minutos para tener la app online**

---

## 📱 **URL FINAL PARA TU JEFE**

Después del deploy tendrás algo como:
```
https://ocrprisma-production.up.railway.app
```

**Le mandas esa URL y listo!** 🎉

### **Instrucciones para tu jefe:**
1. Abrir la URL
2. Arrastrar una factura (imagen o PDF)
3. Ver los datos extraídos automáticamente
4. Probar con diferentes tipos de facturas

---

## 🔧 **SI ALGO FALLA:**

### **Problema: PDFs no funcionan**
**Solución:** Usar Render con Docker (OPCIÓN 2)

### **Problema: Railway falla**
**Solución:** Cambiar PORT a 3000 en variables de entorno

### **Problema: GitHub no conecta**
**Solución:** Hacer repo público temporalmente

---

**¿Empezamos con Railway?** Es lo más rápido para que tu jefe pueda probar hoy mismo! 🚀
