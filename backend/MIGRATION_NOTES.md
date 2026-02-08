
# 📝 Notas de Migración - Timestamps

## Cambios Realizados

Se han agregado campos `createdAt` y `updatedAt` a todos los modelos de la base de datos:

- **User**: createdAt, updatedAt
- **Student**: createdAt, updatedAt
- **Course**: createdAt, updatedAt
- **Enrollment**: createdAt, updatedAt

## Pasos para Aplicar los Cambios

1. **Crear una nueva migración:**
   ```bash
   npm run migrate:dev
   ```
   
   Esto creará una nueva migración con los campos de timestamps.

2. **Aplicar la migración:**
   La migración se aplicará automáticamente al ejecutar el comando anterior.

3. **Regenerar el cliente de Prisma:**
   ```bash
   npm run generate
   ```

## Notas Importantes

- Los registros existentes tendrán `createdAt` y `updatedAt` con la fecha de la migración.
- Los nuevos registros tendrán automáticamente estos campos.
- `updatedAt` se actualiza automáticamente cuando se modifica un registro.

## Si Necesitas Resetear la Base de Datos

```bash
npm run migrate:reset
npm run db:seed
```

⚠️ **Advertencia**: Esto eliminará todos los datos existentes.


