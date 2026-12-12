// Scripts import react-site data modules, which read Vite env variables.
interface ImportMetaEnv {
  readonly [key: string]: string | undefined
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
