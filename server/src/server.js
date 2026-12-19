import './config/loadEnv.js';
import app from './app.js';
import { connectDB } from './config/db.js';
const port = process.env.PORT || 5000;
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required. Add the Atlas connection string to server/.env.');
if (!process.env.JWT_SECRET || /replace-with|placeholder/i.test(process.env.JWT_SECRET)) {
  throw new Error('JWT_SECRET must be a unique random secret; replace the example value in server/.env.');
}
try {
  await connectDB();
  app.listen(port, () => console.log(`TaskFlow API listening on port ${port}`));
} catch (error) {
  console.error(`MongoDB connection failed: ${getMongoConnectionHint(error)}`);
  process.exit(1);
}

function getMongoConnectionHint(error) {
  const causes = [];
  for (let current = error; current && !causes.includes(current); current = current.cause) causes.push(current);
  const codes = new Set(causes.map((cause) => cause.code).filter(Boolean));
  const names = new Set(causes.map((cause) => cause.name).filter(Boolean));

  if (codes.has(18) || causes.some((cause) => cause.codeName === 'AuthenticationFailed')) {
    return 'Atlas rejected authentication. Check the database username and password, and URL-encode special characters in the password.';
  }
  if (names.has('MongoParseError') || names.has('MongoInvalidArgumentError')) {
    return 'The connection string is invalid. Copy the driver connection string from Atlas and check its format.';
  }
  if (codes.has('ENOTFOUND') || codes.has('EAI_AGAIN')) {
    return 'The cluster hostname could not be resolved. Recheck the Atlas URI and network connection.';
  }
  if (codes.has('ECONNREFUSED')) {
    return 'The MongoDB host refused the connection. Check that the cluster is available and the host and port are correct.';
  }
  if (names.has('MongoServerSelectionError') || names.has('MongooseServerSelectionError') || names.has('MongoNetworkError')) {
    return 'Atlas could not be reached. Check that the cluster is running and this machine’s public IP is allowed in Atlas Network Access.';
  }
  return `Check the Atlas URI, cluster availability, database credentials, and IP access list (error type: ${error.name || 'unknown'}).`;
}
