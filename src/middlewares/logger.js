export const logger = async (req, res, next)=>{
    

    console.log(`${[req.method]} - ${req.url} - ${res.statusCode} - ${req.ip}`)
    next()
}