import express from 'express';
import campaignsController from '../controllers/campaignsController';

const route = express.Router();

class CampaignRoutes {
   constructor() {
      route.post(`/`, campaignsController.createCampaign);
      route.put(`/`, campaignsController.updateCampaign);
      route.get(`/:user/:startDate/:endDate`, campaignsController.getCampaigns);

      return route;
   }
   
}

export default new CampaignRoutes();