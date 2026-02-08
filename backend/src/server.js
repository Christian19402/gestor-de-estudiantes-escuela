require('dotenv').config(); 
const app = require('./app');


const requiredEnvVars = ['JWT_SECRET', 'DATABASE_URL'];
const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Error: Faltan variables de entorno requeridas:');
  missingVars.forEach((varName) => console.error(`   - ${varName}`));
  console.error('\n💡 Crea un archivo .env en la raíz del proyecto con estas variables.');
  console.error('   Puedes usar .env.example como referencia.\n');
  process.exit(1);
}

const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.info(`Servidor iniciado exitosamente`, {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
  });
  console.log(`✅ Servidor corriendo en puerto ${PORT}`);
  console.log(`📝 Entorno: ${process.env.NODE_ENV || 'development'}`);
});
