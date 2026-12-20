import { parseEther } from "viem";
import { artifacts, deployScript } from "../rocketh/deploy.js";

/**
 * Deploys "Balloons" and "DEX".
 *
 * On localhost, the deployer account is the one that comes with Hardhat, which is already funded.
 *
 * When deploying to live networks (e.g `yarn deploy --network sepolia`), the deployer account
 * should have sufficient balance to pay for the gas fees for contract creation.
 *
 * You can generate a random account with `yarn generate` which will fill DEPLOYER_PRIVATE_KEY_ENCRYPTED
 * in the .env file (used in hardhat.config.ts).
 * Run `yarn account` to check the deployer balance on every network.
 */
export default deployScript(
  async ({ deploy, execute, read, namedAccounts, network }) => {
    const { deployer } = namedAccounts;

    const balloons = await deploy("Balloons", {
      account: deployer,
      artifact: artifacts.Balloons,
      args: [],
    });

    const dex = await deploy("DEX", {
      account: deployer,
      artifact: artifacts.DEX,
      args: [balloons.address],
    });

    // Replace "" with your front-end address to get 10 balloons on deploy.
    const frontendAddress: string = "";
    if (frontendAddress.trim().length > 0) {
      await execute(balloons, {
        functionName: "transfer",
        args: [frontendAddress as `0x${string}`, parseEther("10")],
        account: deployer,
      });
    }

    // Init DEX if not already initialized.
    // Use 5 ETH on local Hardhat, and 0.005 ETH on public testnets so Sepolia gas/balance isn't exceeded.
    const currentLiquidity = await read(dex, { functionName: "totalLiquidity" });
    if (currentLiquidity === 0n) {
      const initEthAmount = network.chain.id === 31337 ? parseEther("5") : parseEther("0.005");
      const initTokenAmount = parseEther("5");
      console.log("Approving DEX (" + dex.address + ") to take Balloons from main account...");
      await execute(balloons, { functionName: "approve", args: [dex.address, parseEther("100")], account: deployer });
      console.log("INIT exchange...");
      await execute(dex, {
        functionName: "init",
        args: [initTokenAmount],
        value: initEthAmount,
        account: deployer,
      });
    }
  },
  // Tags are useful if you have multiple deploy files and only want to run one of them.
  // e.g. yarn deploy --tags DEX
  { tags: ["Balloons", "DEX"] },
);
