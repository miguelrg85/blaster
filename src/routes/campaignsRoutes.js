import express from 'express';

import authMiddleware      from '../middlewares/authMiddleware';
import campaignsController from '../controllers/campaignsController';

const route = express.Router();

class CampaignRoutes {
   constructor() {
      route.post(`/`,         authMiddleware.ensureAuth, campaignsController.createCampaign);
      route.put(`/`,          authMiddleware.ensureAuth, campaignsController.updateCampaign);
      route.put(`/control`,   authMiddleware.ensureAuth, campaignsController.controlCampaign);
      route.get(`/:user`,     authMiddleware.ensureAuth, campaignsController.getCampaigns);

      return route;
   }
}

export default new CampaignRoutes();