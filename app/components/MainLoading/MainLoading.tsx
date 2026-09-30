import styles from "./MainLoading.module.css";

function MainLoading() {
  return (
    <main className={styles.mainLoading}>
      <p>Welcome to Readr!</p>
      <p>Loading...</p>
    </main>
  );
}
export { MainLoading };
