import moment  from 'moment';
import colors  from 'colors';

class UtilsClass {
   constructor() {}

   logger = async (type, file, method, message) => {
      switch (type) {
         case 'error':
            console.error(colors.brightRed(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method.toUpperCase()} ::: ${message}`));
            return
         break;
         case 'warning':
            console.warn(colors.brightYellow(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method.toUpperCase()} ::: ${message}`));
            return
         break;
         case 'info':
            console.info(colors.brightCyan(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method.toUpperCase()} ::: ${message}`));
            return
            break;
         case 'success':
            console.info(colors.brightGreen(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method.toUpperCase()} ::: ${message}`));
            return
         break;
         default:
            console.log(colors.brightMagenta(`[${moment().format('YYYY-MM-DD HH:mm:ss')}] ${message}`));
            return
         break;
      }

   }
}

export default new UtilsClass();