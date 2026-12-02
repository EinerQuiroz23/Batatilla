import {
  findAllProducts,
  findProductByCode,
  setProductStockAndPrice
} from '../repository/product.repository.js';
import { BadRequestError, NotFoundError } from '../utils/errors.js';

export function listInventory() {
  return findAllProducts();
}

export function adjustProduct(code, { stockAvailable, unitPrice }) {
  const existing = findProductByCode(code);
  if (!existing) {
    throw new NotFoundError(`Producto "${code}" no encontrado.`);
  }

  if (stockAvailable !== undefined && Number(stockAvailable) < 0) {
    throw new BadRequestError('El stock no puede ser negativo.');
  }
  if (unitPrice !== undefined && Number(unitPrice) < 0) {
    throw new BadRequestError('El precio unitario no puede ser negativo.');
  }

  return setProductStockAndPrice(
    code,
    {
      stockAvailable: stockAvailable !== undefined ? Number(stockAvailable) : undefined,
      unitPrice: unitPrice !== undefined ? Number(unitPrice) : undefined
    },
    new Date().toISOString()
  );
}
