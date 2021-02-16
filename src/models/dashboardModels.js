import dbBlaster from '../config/blasterDB';
import utils from '../utils/utils';
class DashboardModel {
   constructor() {}

   activeCampaign = async () => {
      try {
         const query = `SELECT idCampaign, campaign FROM campaigns WHERE status = 'active' AND `
         const conn = await dbBlaster.getConnection();
         let result = await conn.query(query);
      } catch (error) {
         utils.logger('error', 'dashboardModel', 'activeCampaign', error);
      }
   }
}

export default new DashboardModel();