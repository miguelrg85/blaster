import blasterModel  from '../models/blasterModel';
import moment from 'moment-timezone'
import path from 'path';
import utils from '../utils/utils';

import * as XLSX from 'xlsx';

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
         
         res.send(towns)
      } catch (error) {
         res.status(500).send(`No se puede obtener los municipios ${error}`)
      }
   }

   getReport = async (req, res) => {
      try {
         const validate = await utils.validateDirectoryExists(  path.join(__dirname, '../reports'))
         console.log(validate)
         
         const date = moment().format('YYYYMMDD_HHmmss');
         const { idCampaign, effective, name } = req.query;

         const result = await blasterModel.getReport(idCampaign, effective);

         const report = XLSX.utils.json_to_sheet(result);
         const workbook = XLSX.utils.book_new();

         XLSX.utils.book_append_sheet(workbook, report, 'Reporte');
         XLSX.writeFile(workbook, path.join(__dirname, `../reports/${date}-${name}.xlsx`));

         res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
         res.setHeader("Content-Disposition","attachment; filename=" + "data.xlsx");
         res.sendFile(path.join(__dirname, `../reports/${date}-${name}.xlsx`))         

      } catch (error) {
         console.log(error)
         res.status(500).send(error.code)
      }
   }

}

export default new BlasterController();

