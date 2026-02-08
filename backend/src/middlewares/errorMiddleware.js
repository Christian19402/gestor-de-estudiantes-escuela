const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error('Error en la aplicación', {
    message: err.message,
    code: err.code,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  
  if (err.status && err.message) {
    return res.status(err.status).json({ message: err.message });
  }

  
  if (err.code) {
    switch (err.code) {
      case 'P2002':
        
        const field = err.meta?.target?.[0] || 'campo';
        return res.status(409).json({
          message: `Ya existe un registro con este ${field}`,
        });

      case 'P2003':
        
        const fieldName = err.meta?.field_name || 'recurso relacionado';
        return res.status(400).json({
          message: `Referencia inválida: el ${fieldName} no existe`,
          field: fieldName,
          code: 'FOREIGN_KEY_VIOLATION',
        });

      case 'P2025':
      
        return res.status(404).json({
          message: err.meta?.cause || 'Recurso no encontrado',
          code: 'NOT_FOUND',
        });

      case 'P2014':
        
        return res.status(400).json({
          message: 'No se puede realizar esta operación debido a relaciones existentes',
        });

      default:
        return res.status(400).json({
          message: 'Error en la base de datos',
          code: err.code,
        });
    }
  }

  // Errores de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Token inválido' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Token expirado' });
  }

  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Error de validación',
      errors: err.errors,
    });
  }

  // Error por defecto
  res.status(err.status || 500).json({
    message: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
  