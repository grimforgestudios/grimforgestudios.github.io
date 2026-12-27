// GRIMFORGE PLAYER FEEDBACK SYSTEM
// Only the public form ID belongs here. Never paste credentials.
const GF_CONFIG = {
  service: {provider: 'formspree', formId: '', timeout: 15000},
  languages: ['es','en'],
  games: [
    {id:'orbit',title:['ANOMATTER: ORBIT','ANOMATTER: ORBIT'],tag:'ANOMATTER: ORBIT',platforms:['android','other']},
    {id:'studio',title:['Consulta general al estudio','General studio enquiry'],tag:'STUDIO',platforms:['web','other'],general:true}
  ],
  platforms:{android:['Android','Android'], web:['Web','Web'],other:['Otra','Other']},
  categories:{
    IDEA:['Sugerencia o idea','Suggestion or idea'],
    BUG:['Reportar un error','Bug report'],
    PERFORMANCE:['Problema de rendimiento','Performance issue'],
    GENERAL:['Consulta general','General enquiry'],OTHER:['Otro','Other']
  }
};