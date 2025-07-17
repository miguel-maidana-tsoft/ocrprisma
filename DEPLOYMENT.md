# Deploying OCR PRISMA to Railway

## 🚀 **DEPLOYMENT INSTRUCTIONS**

### Railway Setup (Recommended)
1. Create account at https://railway.app
2. Connect GitHub repository 
3. Deploy with one click

### Configuration Required:

```bash
# Environment Variables (Railway Dashboard)
NODE_ENV=production
PORT=3000
```

### Build Configuration:

#### Root directory settings:
- **Framework**: Node.js
- **Build Command**: `npm run install-all && npm run build`  
- **Start Command**: `npm run server`
- **Port**: 3000

### Important Notes:

⚠️ **POPPLER DEPENDENCY**: Railway Linux environment may not have Poppler installed by default.

**Solution Options:**
1. **Use alternative PDF processing** (remove Poppler dependency)
2. **Docker deployment** with Poppler included
3. **Disable PDF processing** for demo (images only)

### Alternative: Render.com
- More Docker-friendly
- Better for system dependencies
- Free tier available

## 🔧 **QUICK DEPLOYMENT STEPS**

1. Push to GitHub
2. Connect Railway/Render
3. Set environment variables
4. Deploy
5. Share URL with boss

**Result**: Simple URL like `https://ocrprisma-production.up.railway.app`
