import dbBlaster from '../config/blasterDB';
import utils from '../utils/utils';
class DashboardModel {
   constructor() {}

   activeCampaign = async () => {
      let conn = null;

      try {
         const query = `SELECT idCampaign, campaign FROM campaigns WHERE status = 'active' AND `
         conn = await dbBlaster.getConnection();
         let result = await conn.query(query);
      } catch (error) {
         utils.logger('error', 'dashboardModel', 'activeCampaign', error);
      } finally {
         if ( conn ) {
            conn.end();
         }
      }
   }
}

export default new DashboardModel();