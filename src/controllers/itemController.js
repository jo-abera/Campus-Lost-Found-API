import * as itemService from "../services/itemService.js";

export function listItems(req, res, next) {
  try {
    const items = itemService.getAllItems({
      type: req.query.type,
      status: req.query.status,
    });
    res.json(items);
  } catch (error) {
    next(error);
  }
}

export function getItem(req, res, next) {
  try {
    const item = itemService.getItemById(req.itemId);
    res.json(item);
  } catch (error) {
    next(error);
  }
}

export function createItem(req, res, next) {
  try {
    const item = itemService.createItem(req.body);
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
}

export function updateItem(req, res, next) {
  try {
    const item = itemService.updateItem(req.itemId, req.body);
    res.json(item);
  } catch (error) {
    next(error);
  }
}

export function claimItem(req, res, next) {
  try {
    const item = itemService.claimItem(req.itemId);
    res.json(item);
  } catch (error) {
    next(error);
  }
}

export function removeItem(req, res, next) {
  try {
    itemService.deleteItem(req.itemId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}