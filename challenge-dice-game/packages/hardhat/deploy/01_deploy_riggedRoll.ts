import { artifacts, deployScript } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const diceGame = env.get("DiceGame");
    const diceGameAddress = diceGame.address;

    const riggedRoll = await env.deploy("RiggedRoll", {
      account: env.namedAccounts.deployer,
      artifact: artifacts.RiggedRoll,
      args: [diceGameAddress],
    });

    // Replace "" with your frontend address if you want a non-deployer wallet as owner.
    const FRONTEND_ADDRESS: string = "";
    if (FRONTEND_ADDRESS.trim().length > 0) {
      await env.execute(riggedRoll, {
        functionName: "transferOwnership",
        args: [FRONTEND_ADDRESS as `0x${string}`],
        account: env.namedAccounts.deployer,
      });
    }
  },
  { tags: ["RiggedRoll"] },
);
