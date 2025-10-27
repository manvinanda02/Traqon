const cron = require("node-cron");

cron.schedule("*/10 * * * *", () => {
  console.log("📡 Simulated SIM tracking pull every 10 mins...");
  // You can add logic to fetch from API and insert into DB here.
});
