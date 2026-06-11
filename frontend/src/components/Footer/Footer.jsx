import React from "react";
import styles from "./Footer.module.scss";

const Footer = () => {
  return (
    <footer>
      <div className={styles.container}>
        <span className={styles.phrase}>Окей — Сервис Быстрого Такси</span>
        <hr />
        <section className="d-flex flex-column justify-content-end">
          <ul className={styles.socialLinks}>
            <li>
              <a
                href="https://www.facebook.com/groups/zaslauje/"
                className={styles.socialLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/zaslavlonline/"
                className={styles.socialLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href="https://vk.com/zaslaye"
                className={styles.socialLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Vk
              </a>
            </li>
          </ul>
        </section>
      </div>
    </footer>
  );
};

export default Footer;
