import campaignsModel   from '../models/campaignsModel';
import contactsModel    from '../models/contactsModel';
import utils            from '../utils/utils';

class CampaignController {
   constructor() {}

   createCampaign = async (req, res) => {
      try {
         let summary = new Object();
         let contacts;
         let nameCampaign = req.body.city;
         let idCampaign = await campaignsModel.addCampaign(req.body);
         
         summary.name = req.body.name;

         if( nameCampaign !== 'nacional' && nameCampaign !== 'circunscripcion') {
            nameCampaign = nameCampaign.substring(4);
            summary.city = nameCampaign.charAt(0).toUpperCase() + nameCampaign.slice(1);
         }


         if( idCampaign > 0 && nameCampaign ) {
            summary.idCampaign = idCampaign;
            utils.logger('info', 'campaignsController', 'createCampaign', `Camapaña ${idCampaign} agregada correctmente`);
            contacts = await contactsModel.generateDatabase(idCampaign, req.body); 
         }
         if( contacts ) {
            summary.totalRecords = contacts;
            utils.logger('info', 'campaignsController', 'createCampaign', `Contactos agregados correctamente a la campaña ${idCampaign}`);
            const answers = await contactsModel.populateAnswers(idCampaign);
            if( answers ) {
               utils.logger('info', 'campaignsController', 'createCampaign', `Respuestas agregadas a la campaña ${idCampaign}`);
               res.send({success: true, message: 'Proceso de creación de campaña finalizado', data : summary});
            } else {
               utils.logger('info', 'campaignsController', 'createCampaign', `No se pudieron agregar las respuestas a la campaña ${idCampaign}`);
               res.status(500).send({success: false, message: 'No se ha agregado la campaña', data : []})
            }
         } else {
            utils.logger('info', 'campaignsController', 'createCampaign', `No se pudieron agregar los contactos a la campaña ${idCampaign}`);
            res.status(500).send({success: false, message: 'No se ha agregado la campaña', data : []})
         }

      } catch (error) {
         console.log(error);
        res.status(500).send(error);
      }
   }

   getCampaigns = async (req, res) => {
      try {
         const {user} = req.params;
         let campaigns = new Array();
         let rows = await campaignsModel.getEfectiveByCampaign();

         if( rows.length > 0 ) {
            for (const i in rows) {            
               if( typeof rows[i].idCampaign !== 'undefined' ) {                  
                  console.log(rows[i].idCampaign);
                  let campaign = await campaignsModel.getCampaigns(user, rows[i].idCampaign, rows[i].effective);
                  campaigns.push(campaign);
               }
            }
            res.send({success: true, message: '', data : campaigns});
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

   controlCampaign = async (req, res) => {
      try {
         const { idCampaign, control } = req.body;
         let result = await campaignsModel.controlCampaign(idCampaign, control);

         if( result.affectedRows > 0 ) {
            res.send({success: true, message: 'Campaña actualizada correctamente', data : []});
         } else {
            res.status(500).send({success: false, message: 'No se puedo actualizar la campaña', data : []})
         }
      } catch (error) {
         res.status(500).send(error);
      }
   }
}

export default new CampaignController();
