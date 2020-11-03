import bcrypt     from 'bcrypt';
import CryptoJS   from 'crypto-js';
import colors     from 'colors';
import env        from 'dotenv';
import moment     from 'moment';
import path       from 'path';
import jwt        from 'jsonwebtoken';

const NODE_ENV = process.env.NODE_ENV || 'development';

env.config({
   path: path.join(__dirname, `../../.env.${NODE_ENV}`)
});

class UtilsClass {
   constructor() {}

   logger = async (type, file, method, message) => {
      switch (type) {
         case 'error':
            console.error(colors.brightRed(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method} ::: ${message}`));
            return
         break;
         case 'warning':
            console.warn(colors.brightYellow(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method} ::: ${message}`));
            return
         break;
         case 'info':
            console.info(colors.brightCyan(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method} ::: ${message}`));
            return
            break;
         case 'success':
            console.info(colors.brightGreen(`[${moment().format('YYYY-MM-DD HH:mm:ss')}]  (${type}) -- ${file} -> ${method} ::: ${message}`));
            return
         break;
         default:
            console.log(colors.brightMagenta(`[${moment().format('YYYY-MM-DD HH:mm:ss')}] ${message}`));
            return
         break;
      }
   }

   decrypt = async (password) => {
      try {
         let bytes = CryptoJS.AES.decrypt(password, process.env.HASH);
         let plaintext = bytes.toString(CryptoJS.enc.Utf8);
         return plaintext.toString(CryptoJS.enc.Utf8);
      } catch (error) {
         this.logger('error', 'utils', 'decrypt', error)
         throw `Error al desencriptar la contraseña`;
      }
   }

   encrypt = async (password) => {
      try {
         const saltRounds = 10;
         const passwordEncrypted = bcrypt.hashSync(password, saltRounds);
         
         return passwordEncrypted;
      } catch (error) {
         this.logger('error', 'utils', 'encrypt', error)
         throw `Error al encriptar la contraseña`;
      }
   }

   comparePassword = async (textPassword, hash) => {
      try {
         return bcrypt.compareSync(textPassword, hash);
      } catch (error) {
         this.logger('error', 'utils', 'comparePassword', error)
         throw `Error al comparar la contraseña`;
      }
   }

   generateToken = async (data) => {
      try {
        const token = await jwt.sign(
            {},
           process.env.KEY, 
           { expiresIn: '8h' }
         );
         return token;
      } catch (error) {
         this.logger('error', 'utils', 'decrypt', error);
         throw 'No se puede generar el token';
      }
   }
}

export default new UtilsClass();