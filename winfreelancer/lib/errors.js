// An error whose text is safe to show to the person (everything else becomes "Something went wrong").
export class Oops extends Error{}
export const oops=m=>{throw new Oops(m);};
export const answer=(e,fail)=>e instanceof Oops?Response.json({error:e.message},{status:400}):fail(e);
