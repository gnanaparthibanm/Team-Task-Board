import * as AuthService from '../services/auth.service.js';

export async function register(req, res, next) {
  try {
    const result = await AuthService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await AuthService.login(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const profile = await AuthService.getMe(req.user.userId);
    res.json(profile);
  } catch (err) {
    next(err);
  }
}
