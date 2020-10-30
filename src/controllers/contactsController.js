import contactsModel from '../models/contactsModel';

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
};

export default new ContactsController();