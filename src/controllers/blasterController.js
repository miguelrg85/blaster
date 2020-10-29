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
         if( contexts.length > 1 )
            contexts.pop();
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
}

export default new BlasterController();

