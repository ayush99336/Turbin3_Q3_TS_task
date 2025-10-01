import {
  address,
  appendTransactionMessageInstructions,
  assertIsTransactionWithinSizeLimit,
  createKeyPairSignerFromBytes,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  createTransactionMessage,
  devnet,
  getSignatureFromTransaction,
  pipe,
  sendAndConfirmTransactionFactory,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
  addSignersToTransactionMessage,
  getProgramDerivedAddress,
  generateKeyPairSigner,
  getAddressEncoder,
  lamports
} from "@solana/kit";
import { getInitializeInstruction, getSubmitTsInstruction } from
  "./clients/js/src/generated/index";

const MPL_CORE_PROGRAM =
  address("CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d");
const PROGRAM_ADDRESS =
  address("TRBZyQHB3m68FGeVsqTK39Wm4xejadjVhP5MAZaKWDM");
const SYSTEM_PROGRAM = address("11111111111111111111111111111111");
import { getTransferSolInstruction } from "@solana-program/system";
import wallet from "./Turbin-wallet.json";
const LAMPORTS_PER_SOL = BigInt(1_000_000_000);
const keypair = await createKeyPairSignerFromBytes(new
  Uint8Array(wallet));
// Define our Turbin3 wallet to send to
const turbin3Wallet =
  address('G7MTCM2S1W6ufPhYLjodUyRZLBFbPz91CXd5C63aWoqV');
// Create an rpc connection
const rpc = createSolanaRpc(devnet("https://api.devnet.solana.com"));
const rpcSubscriptions =
  createSolanaRpcSubscriptions(devnet('ws://api.devnet.solana.com'));
const transferInstruction = getTransferSolInstruction({
  source: keypair,
  destination: turbin3Wallet,
  amount: lamports(1n * LAMPORTS_PER_SOL)
});
const { value: latestBlockhash } = await
  rpc.getLatestBlockhash().send();
const transactionMessage = pipe(
  createTransactionMessage({ version: 0 }),
  tx => setTransactionMessageFeePayerSigner(keypair, tx),
  tx => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash,
    tx),
  tx => appendTransactionMessageInstructions([transferInstruction],
    tx)
);
const signedTransaction = await
  signTransactionMessageWithSigners(transactionMessage);
assertIsTransactionWithinSizeLimit(signedTransaction);
const sendAndConfirmTransaction = sendAndConfirmTransactionFactory({
  rpc, rpcSubscriptions
});
try {
  await sendAndConfirmTransaction(
    signedTransaction,
    { commitment: 'confirmed' }
  );
  const signature = getSignatureFromTransaction(signedTransaction);
  console.log(`Success! Check out your TX here:
https://explorer.solana.com/tx/${signature}?cluster=devnet`);
} catch (e) {
  console.error('Transfer failed:', e);
}
