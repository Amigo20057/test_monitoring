import express, { NextFunction, Request, Response } from "express";
import "dotenv/config";
import { httpRequestDuration, register } from "./utils/metric";

const port = process.env.PORT;
const app = express();

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use((req: Request, res: Response, next: NextFunction) => {
  const end = httpRequestDuration.startTimer();

  res.on("finish", () => {
    end({
      method: req.method,
      route: req.route?.path || req.path,
      status: req.statusCode,
    });
  });

  next();
});

app.get("/", (req: Request, res: Response) => {
  res.send("test router");
});

app.get("/metrics", async (req: Request, res: Response) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

app.listen(port, () => {
  console.log(`SERVER IS RUNNING ON PORT: ${port}`);
});
