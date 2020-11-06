import datacardModel from '../models/datacardModel.js';

class DatacardController {
   constructor() {}

   getDatacard = async (req, res) => {
      try {
         const states = await datacardModel.getDatacard(req.query);
         res.send(states)
      } catch (error) {
         res.status(500).send({ success: true, data: [], message: error })
      }
   };

   getTowns = async (req, res) => {
      try {
         const data = await datacardModel.getTowns(req.query.state);
         
         res.send(data);
      } catch (error) {
         res.status(500).send(error);
      }
   }
}

export default new DatacardController();