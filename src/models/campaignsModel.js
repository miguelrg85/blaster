import blasterDB      from '../config/blasterDB';
import utils   from '../utils/utils';

class CampaignModel {
   constructor() {}

   addCampaign = async (data) => {
      try {
         const query = `INSERT INTO campaigns (name, userId, blacklistId, startDate, endDate, typeDB, town, status, tps, sweeps, ringTime, callDuration, anum, dateCreated) VALUES
         ('${data.name}', ${data.userId}, ${data.blacklistId}, '${data.startDate}', '${data.endDate}', '${data.typeDB}', '${data.town}',
         '${data.status}', ${data.tps}, ${data.sweeps}, ${data.ringTime}, ${data.callDuration}, '${data.anum}', NOW())`;
         
         let conn = await blasterDB.getConnection();
         let result = await conn.query(query);
         
         conn.end();
         return result.insertId > 0 ? result.insertId : 0;

      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'addCampaign', error);
         throw error;
      }
   }

   getCampaigns = async (user, startDate, endDate) => {
      try {
         const query = `SELECT * FROM campaigns WHERE userId = ${user} AND dateCreated BETWEEN '${startDate}' AND '${endDate}'`;
         const conn =   await blasterDB.getConnection();
         const result = await conn.query(query);

         conn.end();
         return result;
      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'addCampaign', error);
         throw error;
      }
   }

   updateCampaign = async (data) => {
      try {
         const query = `
            UPDATE campaigns SET 
            name = ?, town = ?, status = ?, tps = ?, sweeps = ?, ringTime = ?, callDuration = ?, anum = ?, startDate = ?,  endDate = ?, blacklistId = ?, updatedByUser = ?, dateUpdated = NOW()
            WHERE idCampaign = ${data.idCampaign}`;
         const conn = await blasterDB.getConnection();
         const result = await conn.query(query, [data.name, data.town,data.status, data.tps, data.sweeps, data.ringTime, data.callDuration, data.anum, data.startDate, data.endDate, data.blacklistId, data.userUpdate]);
         
         conn.end();
         return result;
      } catch (error) {
         await utils.logger('error', 'campaignsModel', 'updateCampaign', error);
         throw error;
      }
   }
}

export default new CampaignModel();