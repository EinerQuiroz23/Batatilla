import { adjustProduct, listInventory } from '../service/inventory.service.js';
import { sendSuccess } from '../utils/response.js';

export function getInventory(_req, res, next) {
  try {
    const products = listInventory();
    return sendSuccess(res, products, 'Inventario actual de planta.');
  } catch (error) {
    return next(error);
  }
}

export function patchProduct(req, res, next) {
  try {
    const updated = adjustProduct(req.params.code, req.body);
    return sendSuccess(res, updated, 'Producto actualizado correctamente.');
  } catch (error) {
    return next(error);
  }
}
