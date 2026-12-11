const cardPlayPool = require("../../utils/db-connection").cardPlayPool;
const cardplayPokerPool =
  require("../../utils/db-connection").cardplayPokerPool;
  const moment = require('moment');

module.exports = class RawQueries {
  static async getQuestionInfo(id) {
    try {

      let query = `SELECT id, question ,answer, status, author,parent_id as parentId,rating_slab as ratingSlab, answer_type as answerType, sequence, answer_mandatory as answerMandatory,added_on as addedOn,modified_on as modifiedOn,linux_added_on as linuxAddedOn,linux_modified_on as linuxModifiedOn FROM cp_crm_feedback where id=${id}`;
      const result = await cardPlayPool.query(query);
      return result[0]

    } catch (error) {
      throw error;

    }
  }
  static async getAllQuestions() {
    try {
      let query = `SELECT id,question, status, author,parent_id as parentId,rating_slab as ratingSlab,answer_type as answerType,sequence,answer_mandatory as answerMandatory,added_on as addedOn,modified_on as modifiedOn,linux_added_on as linuxAddedOn,linux_modified_on as linuxModifiedOn  FROM cp_crm_feedback`;

      const result = await cardPlayPool.query(query);
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  

  static async mainQuesSql(callFrom) {
    try {
      
      let query = `select id,question,answer, status, author from cp_crm_feedback where parent_id=0`;
      if(callFrom!="admin")
      query+=` and status = 'active' order by sequence ASC`;
      let result = await cardPlayPool.query(query);
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  // static async mainQuesSqlNot() {
  //   try {
  //     let query = `select id,question,answer, status, author from cp_crm_feedback where parent_id=0 and status = 'active' order by sequence ASC`;

  //     const result = await cardPlayPool.query(query);
  //     return result[0];
  //   } catch (error) {
  //     throw error;
  //   }
  // }


  static async isQuestionIdExists(id) {
    try {

      let query = `SELECT id, question ,answer, status, author,parent_id as parentId,rating_slab as ratingSlab, answer_type as answerType, sequence, answer_mandatory as answerMandatory,added_on as addedOn,modified_on as modifiedOn,linux_added_on as linuxAddedOn,linux_modified_on as linuxModifiedOn FROM cp_crm_feedback where id=${id}`;
      const result = await cardPlayPool.query(query);
      if(result[0].length==0){
        return false;
      }else {
        return true;
      }

    } catch (error) {
      throw error;

    }
  }

  static async subQuesSql(item,callFrom) {
    try {
      let query = `select id , question, status, answer, author from cp_crm_feedback where parent_id=`+item.id;
      if(callFrom!="admin")
      query+=` AND status like 'active'`;
      const result = await cardPlayPool.query(query);
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  // static async subQuesSqlNotadmin(item) {
  //   try {
  //     let query =`select id,question, status,answer, author from cp_crm_feedback where parent_id=` +item.id +`AND status like 'active'`

  //     const result = await cardPlayPool.query(query);
  //     return result[0];
  //   } catch (error) {
  //     throw error;
  //   }
  // }


  static async createQuestion() {
    try {
      let query = `SELECT * FROM cp_crm_feedback`;

      const result = await cardPlayPool.query(query);
      return result[0];
    } catch (error) {
      throw error;
    }
  }
  
  static async createFeedbackReport(fromDate,toDate,agentName,user) {
    try {
      let query = `select * from cp_user_feedback where feedback_submit_date >=`+fromDate+ ` and feedback_submit_date <=`+toDate;
      if(agentName)
      query+=` and agent_name ='${agentName}'`;
      if(user)
      query+=` and user='${user}'`;
      const result = await cardPlayPool.query(query);
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  

 


  static async createFeedbackReportjoins(row) {
    try {
      let query = `select a.user_id as userId, a.user_name as userName, c.level as level from cp_user a left join cardplay_poker.cp_loyalty b on a.user_id = b.user_id left join cardplay_poker.cp_user_level c on b.level_id = c.id where a.user_name = + '${row.user}' or a.email = '${row.user}' `;
      
      const result = await cardPlayPool.query(query);
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  static async createFeedbackReportanswers(row) {
    try {
      let query = `select * from cp_crm_feedback_answer where feedback_id = '${row.feedback_id}'`;
      
      const result = await cardPlayPool.query(query);
      return result[0];
    } catch (error) {
      throw error;
    }
  }
};

   
  
