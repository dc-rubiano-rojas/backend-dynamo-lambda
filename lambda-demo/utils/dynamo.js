import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({
  region: "us-east-1",
  //endpoint: "http://dynamodb-local:8000",
  endpoint: "http://127.0.0.1:8000",
  credentials: {
    accessKeyId: "",
    secretAccessKey: "",
  },
});

export const ddb = DynamoDBDocumentClient.from(client);
