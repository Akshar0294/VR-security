import React from "react";
import FlipLink from "./Fliplink";
import { AnimatePresence, motion } from "motion/react";

const vrsecurity = [
  "VR Security",
  "વિ આર સેક્યુરીટી ",
  "వీ ర్ సెక్యూరిటీ ",
  "वी आर सेक्युरिटी ",
  "வர செக்யூரிட்டி ",
];

const Loader = () => {
  return (
      <motion.div 
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
        transition: {
          duration: 0.5,
          ease: "easeInOut",
        },
      }}
      exit={
        {
          opacity: 0,
          transition: {
            duration: 0.5,
            ease: "easeInOut",
          },
        }
      } 
      className=" w-full h-screen inset-0 flex flex-col items-center justify-center">
        <div className="absolute inset-0 bg-black bg-cyber-grid bg-[length:30px_30px] opacity-20"></div>
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-background to-transparent"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyber-600/20 rounded-full blur-[400px]"></div>
        <FlipLink words={vrsecurity} />
      </motion.div>
  );
};

export default Loader;
