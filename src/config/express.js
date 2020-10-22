import express    from 'express';
import bodyParser from 'body-parser';
import helmet     from 'helmet';
import cors       from 'cors';
import morgan     from 'morgan';
import routes     from '../routes';

const app = express();
const router = express.Router();

class ExpressApp {
   constructor() {
      
      this.setMiddleware();
      this.helmetSecurity();
      this.setErrorHandler();
      
      return app;      
   }

   setMiddleware() {
      app.use(bodyParser.json( {limit: '50mb' } ));
      app.use(bodyParser.urlencoded( { extended: true} ))
      app.use(cors( { origin: true, credentials: true} ));
      app.use(( req, res, next ) => {
         res.header('Content-Type' , 'application/json; charset=utf8');
         next();
      });
      app.use(morgan('dev'));
      app.use('/', routes); 

      app.get('/', (req, res) => {
         res.status(200).json({
            resp: 200,
            desc: "API CONNECTED"
         });
     });
   }

   helmetSecurity() {
      app.use(helmet.hidePoweredBy());
      app.use(helmet.frameguard());
      app.use(helmet.xssFilter());
      app.use(helmet.noSniff());
      app.use(helmet.ieNoOpen());
      app.use(helmet.hsts( { maxAge: 15778476000, force: true } ));
   }

   setErrorHandler() {
      app.use(router.all('*', (req, res) => {
         res.status(404).send( { err: 'not found'});
      }));

      app.use( (err, req, res, next) => {
         let errMsg = '';
         if( err.errors ) {
            const keys = Object.keys(err.errors);
            if( keys && keys.length && err.errors[keys[0]] && err.errors[key[0]].message ) {
               errMsg = err.errors[keys[0].message];
            }
         }
         let response = {}
         response = {
            status:  err.code || 500,
            message: errMsg   || err.message,
            succes:  false,
            errors:  err.errors
         };

         res.status(response.status)
            .json(response)
            .end();
      });
   }
}

export default new ExpressApp();