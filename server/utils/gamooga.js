module.exports = class Gamooga{

    constructor(userId, action, source) {
        this.u = userId;
        this.e = action;
        this.datetime = new Date().getTime();
        this.p=[];

        if(this.source != '')
        {
            this.addGamoogaStringData("platform",source);
        }
    }

    addGamoogaStringData(ky , val)
    {
        this.p.push({"ky":ky,"vl": val ,"tp":"s"});
    }

    addGamoogaIntegerData(ky , val)
    {
        this.p.push({"ky":ky,"vl": val,"tp":"n"});
    }
}