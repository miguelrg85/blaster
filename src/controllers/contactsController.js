import contactsModel from '../models/contactsModel';
import utils         from '../utils/utils';

class ContactsController {
   constructor() {}

   populateDatabase = async ( req, res ) => {
      try {
         const result = await contactsModel.generateDatabase(req.body);
         res.send(result);
      } catch (error) {
         res.status(500).send(error);
      }
   }

   updateCallStatus = async (req, res) => {
      try {
         const {question, answer, uuid, number} = req.body;
         const result = await contactsModel.updateCallStatus(question, answer, uuid, number);
         res.send(result);
      } catch (error) {
         res.status(500).send(false);
      }
   }
   
   appendContacts = async ( req, res ) => {
      try {
         const idCampaign = req.body.idCampaign;
         utils.logger('warning', 'contactsController', 'appendContacts', `Obtener y agregar contactos y respuestas a la campaña ${idCampaign}`);
         const records = await contactsModel.getNewContacts(idCampaign, req.body); 
         
         console.log(records);
      if( records ) {
         utils.logger('info', 'contactsController', 'appendContacts', `Contactos obtenidos correctamente para la campaña ${idCampaign}`);
         const insertrows = await contactsModel.appendContacts(idCampaign, records);
         utils.logger('success', 'contactsController', 'appendContacts', `Contactos insertados correctamente en la campaña ${idCampaign}`);
         const answers = await contactsModel.appendAnswers(idCampaign);
         
         if( answers ) {
            utils.logger('info', 'contactsController', 'appendContacts', `Respuestas agregadas a la campaña ${idCampaign}`);
            res.send({success: true, message: 'Proceso de creación de campaña finalizado', data : [{insertedId: idCampaign}]});
         } else {
            utils.logger('info', 'contactsController', 'appendContacts', `No se pudieron agregar las respuestas a la campaña ${idCampaign}`);
            res.status(500).send({success: false, message: 'No se ha agregado la campaña', data : []})
         }

      } else {
         utils.logger('info', 'contactsController', 'appendContacts', `No se pudieron agregar los contactos a la campaña ${idCampaign}`);
         res.status(500).send({success: false, message: 'No se ha agregado la campaña', data : []})
      }        

      } catch (error) {
         
         res.status(500).send(error);
      }
   }

   queryContact = async ( req, res ) => {
      try {
         const numbers = req.query.numbers;

         let numbersArray = numbers.split(',');

         const results = await contactsModel.queryContactsInPNN(numbersArray);
         res.send(results);
      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'queryContacts', error);
         throw error;
      }
   }

   updateContact = async ( req, res ) => {      
      try {                  
         const result = await contactsModel.updateSipStatus( req.body )
	      console.log('Despues del SIP', result);
         if( result.affectedRows === 1 )
            res.json({status: 'CDR actualizado'})
         else
            res.json({status: 'No se pudo actualizar el CDR'})
      } catch (error) {
         throw error;
      }
   }

   recycleDB = async (req, res) => {
      try {
         
         const updateDB = await contactsModel.recycleDB(req.query.idCampaign)
         
         if( updateDB.affectedRows > 0 ) {
            await contactsModel.updateRecycleCounter(req.query.idCampaign)
            res.send({success : true, count: updateDB.affectedRows})
         } else {
            res.send({success : false, count: updateDB.affectedRows})
         }

      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'recycleDB', error);
         throw error;
      }
   }
};

export default new ContactsController();
