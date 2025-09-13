<template>
  <div style="display: flex;align-items: flex-start">
    <div style="width: 50%;padding: 20px;" class="card">
      <div style="font-size: 20px;font-weight: bold;margin-bottom: 20px">电影排行版</div>
      <div v-for="(item,index) in data.filmList" :key="item.id" @click="goDetail(item.id)" style="cursor: pointer">
        <div style="display: flex;grid-gap: 10px;margin: 10px 0">
          <div style="padding-top: 10px;font-size: 18px">
            <div v-if="index===0" style="color:gold;font-weight: bold">1</div>
            <div v-else-if="index===1" style="color:silver;font-weight: bold">2</div>
            <div v-else-if="index===2" style="color:chocolate;font-weight: bold">3</div>
            <div v-else style="color: #666">{{index+1}}</div>
          </div>
          <el-image :src="item.cover" style="width: 100px;height:auto;" lazy fit="cover"/>
          <div style="flex:1">
            <div style="font-weight: bold;font-size: 20px">{{item.name}}</div>
            <div style="margin: 10px 0;color: #666;font-size: 18px;
            " class="line3"
            >{{item.describe}}</div>
            <div style="margin-bottom: 10px">
              <el-rate allow-half show-score v-model="item.score"></el-rate>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div style="width: 50%">
      <div style="margin-bottom: 20px;margin-top:10px;font-weight: bold;font-size: 20px;padding-left: 50px">系统公告</div>
      <el-timeline>
        <el-timeline-item v-for="item in data.list" :key="item.id" :timestamp="item.createTime" placement="top">
          <el-card>
            <h4>{{item.title}}</h4>
            <p>{{item.content}}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </div>

  </div>
</template>

<script setup>
import { reactive,onMounted } from "vue";
import request from "@/utils/request";
const goDetail=(id)=>{
  location.href="/detail?id="+id;
}
const data=reactive({
  list:[],
  filmList:[]
})
onMounted(()=>{
  request.get("/notice/searchPage").then(res=>{
    data.list=res.data.list
  })
  request.get("/film/Ranking").then(res=>{
    data.filmList=res.data;
    console.log(data.filmList)
  })

})
</script>
<style scoped>
</style>