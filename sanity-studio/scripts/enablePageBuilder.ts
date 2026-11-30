import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2026-11-30'})

const sections = ['hero', 'about', 'disciplines', 'work', 'clients'].map((sectionType) => ({
  _key: sectionType,
  _type: 'sectionReference',
  sectionType,
  hidden: false,
}))

client
  .patch('homepage')
  .setIfMissing({sections})
  .commit()
  .then(() => console.log('Homepage page builder enabled'))
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
