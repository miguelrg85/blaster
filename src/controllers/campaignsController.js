import campaignsModel   from '../models/campaignsModel';
import contactsModel    from '../models/contactsModel';
import utils            from '../utils/utils';
import contactsController from './contactsController';

class CampaignController {
   constructor() {}

   createCampaign = async (req, res) => {
      try {
         let contacts;
         let idCampaign = await campaignsModel.addCampaign(req.body);
         
         if( idCampaign > 0 ) {
            utils.logger('info', 'campaignsController', 'createCampaign', `Camapaña ${idCampaign} agregada correctmente`);
            contacts = await contactsModel.generateDatabase(idCampaign, req.body); 
         }
         if( contacts ) {
            utils.logger('info', 'campaignsController', 'createCampaign', `Contactos agregados correctamente a la campaña ${idCampaign}`);
            const answers = await contactsModel.populateAnswers(idCampaign);
            if( answers ) {
               utils.logger('info', 'campaignsController', 'createCampaign', `Respuestas agregadas a la campaña ${idCampaign}`);
               res.send({success: true, message: 'Proceso de creación de campaña finalizado', data : [{insertedId: idCampaign}]});
            } else {
               utils.logger('info', 'campaignsController', 'createCampaign', `No se pudieron agregar las respuestas a la campaña ${idCampaign}`);
               res.status(500).send({success: false, message: 'No se ha agregado la campaña', data : []})
            }
         } else {
            utils.logger('info', 'campaignsController', 'createCampaign', `No se pudieron agregar los contactos a la campaña ${idCampaign}`);
            res.status(500).send({success: false, message: 'No se ha agregado la campaña', data : []})
         }

      } catch (error) {
        res.status(500).send(error);
      }
   }

   getCampaigns = async (req, res) => {
      try {
         const {user, startDate, endDate} = req.params;

         let result = await campaignsModel.getCampaigns(user, startDate, endDate);

         if( result.length > 0 ) {
            res.send({success: true, message: '', data : result});
         } else {
            res.status(500).send({success: false, message: 'No se pueden obtener las campañas', data : []})
         }
      } catch (error) {
         res.status(500).send(error);
      }
   }
   
   updateCampaign = async (req, res) => {
      try {
         let result = await campaignsModel.updateCampaign(req.body);

         if( result.affectedRows > 0 ) {
            res.send({success: true, message: 'Campaña actualizada correctamente', data : []});
         } else {
            res.status(500).send({success: false, message: 'No se pueden obtener las campañas', data : []})
         }
      } catch (error) {
         res.status(500).send(error);
      }
   }
}

export default new CampaignController();