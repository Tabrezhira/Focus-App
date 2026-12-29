// Sound files are bundled as numbers that point to the file.
declare module '*.wav' {
  const source: number;
  export default source;
}
