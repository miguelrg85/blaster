import blasterModel  from '../models/blasterModel';
import utils         from '../utils/utils';

class BlasterController {
   constructor() {}

   getCids = async (req, res) => {
      try {
         const cids = await blasterModel.getCids(req.params.idUser);
         if( cids.length > 1 )
            cids.pop();
         res.send(cids)
      } catch (error) {
         res.status(500).send(`No se puede obtener los cids`)
      }
   }
   
   getAsteriskContexts = async (req, res) => {
      try {
         const contexts = await blasterModel.getAsteriskContexts(req.params.idUser);

         res.send(contexts)
      } catch (error) {
         res.status(500).send(`No se puede obtener los contexts`)
      }
   }
   
   getBlacklists = async (req, res) => {
      try {
         const blacklists = await blasterModel.getBlacklists(req.params.idUser);
         if( blacklists.length > 1 )
            blacklists.pop();
         res.send(blacklists)
      } catch (error) {
         res.status(500).send(`No se puede obtener las blacklists`)
      }
   }

   getTowns = async (req, res) => {
      try {
         const towns = await blasterModel.getTowns(req.params.city);
         if( towns.length > 1 )            
         res.send(towns)
      } catch (error) {
         res.status(500).send(`No se puede obtener las municipios ${error}`)
      }
   }
}

export default new BlasterController();

