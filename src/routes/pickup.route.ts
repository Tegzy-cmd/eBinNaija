import { Router } from 'express';
import { createPickupRequest, getPickups, updatePickupStatus } from '../controllers/pickup.controller';
import { isAppUser } from '../middleware/isAppUser';
import { isCollector } from '../middleware/isCollector';
import { isRecycler } from '../middleware/isRecycler';
const router = Router();

// Route for creating a pickup request (for users)
router.post('/',isAppUser, createPickupRequest);

// Route for getting the list of pickup requests (for users or recyclers)
router.get('/',isCollector || isRecycler, getPickups);

// Route for updating the pickup status (recyclers accepting or completing)
router.patch('/:pickupId', updatePickupStatus);

export default router;
