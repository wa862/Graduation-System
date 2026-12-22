package com.interviewmind;

import java.util.*;
import org.neo4j.driver.Driver;
import org.springframework.stereotype.Service;

@Service
class TopicGraph {
  private final Driver driver;
  private List<Map<String,Object>> snapshot;
  private Map<Integer,List<Integer>> dependencies;

  TopicGraph(Driver driver){this.driver=driver;}

  // Only synchronize public curriculum metadata. User scores stay in MySQL.
  synchronized Map<Integer,List<Integer>> ancestors(List<Map<String,Object>> topics){
    if(topics.equals(snapshot))return dependencies;
    try(var session=driver.session()){
      dependencies=session.executeWrite(tx->{
        tx.run("""
            MATCH (t:InterviewMind)-[r:REQUIRES|PREREQUISITE]->(:InterviewMind)
            DELETE r
            """).consume();
        var params=Map.<String,Object>of("rows",topics);
        tx.run("""
            UNWIND $rows AS row
            MERGE (j:InterviewMind:Job {name:row.job})
            MERGE (t:InterviewMind:Topic {id:row.id})
            SET t.name=row.topic,t.module=row.module,t.keyword=row.keyword
            MERGE (j)-[:REQUIRES]->(t)
            """,params).consume();
        tx.run("""
            MATCH (n:InterviewMind) WHERE NOT (n)-[:REQUIRES]-()
            AND NOT (n)--() DELETE n
            """).consume();
        tx.run("""
            UNWIND $rows AS row
            UNWIND row.parents AS parentId
            MATCH (t:InterviewMind:Topic {id:row.id}),(p:InterviewMind:Topic {id:parentId})
            MERGE (t)-[:PREREQUISITE]->(p)
            """,params).consume();
        var parents=new HashMap<Integer,List<Integer>>();
        tx.run("""
            MATCH (t:InterviewMind:Topic)-[:PREREQUISITE*1..]->(p:InterviewMind:Topic)
            RETURN DISTINCT t.id AS child,p.id AS parent
            """).forEachRemaining(r->parents.computeIfAbsent(r.get("child").asInt(),k->new ArrayList<>()).add(r.get("parent").asInt()));
        return parents;
      });
      snapshot=topics.stream().map(t->(Map<String,Object>)new HashMap<>(t)).toList();
      return dependencies;
    }
  }
}
