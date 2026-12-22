import { Router } from "express";
import * as itemController from "../controllers/itemController.js";
import {
  parseItemId,
  validateCreateItem,
  validateListFilters,
  validateUpdateItem,
} from "../middleware/validateItem.js";
import { demoAdminGuard } from "../middleware/demoGuard.js";

const router = Router();

router.get("/", validateListFilters, itemController.listItems);
router.get("/:id", parseItemId, itemController.getItem);
router.post("/", validateCreateItem, itemController.createItem);
router.patch("/:id", parseItemId, validateUpdateItem, itemController.updateItem);
router.patch("/:id/claim", parseItemId, itemController.claimItem);
router.delete("/:id", parseItemId, demoAdminGuard, itemController.removeItem);

export default router;