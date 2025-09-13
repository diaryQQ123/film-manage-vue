<template>
  <div class="card">
    <el-input placeholder="请输入电影名" v-model="pages.name" style="width: 300px;margin-right: 10px;margin-bottom: 10px"/>
    <el-button type="primary" style="margin-bottom: 10px" @click="getlist">查询</el-button>
    <el-button @click="reset" style="margin-bottom: 10px">重置</el-button>
  </div>
  <div class="card">
    <el-button :class="{'film-active':pages.categoryId===null}" @click="selectByCategory(null)">全部</el-button>
    <el-button :class="{'film-active':pages.categoryId===item.id}" v-for="item in data.categoryData" :key="item.id" @click="selectByCategory(item.id)">{{item.name}}</el-button>
  </div>
  <div class="card">
    <el-row :gutter="10">
      <el-col :span="6" v-for="item in data.tableData" :key="item.id" style="cursor: pointer"  @click="getDetail(item.id)">
        <el-image style="width: 100%;height: 400px" :src="item.cover" />
        <div style="font-size: 20px;font-weight: bold" class="line1">{{item.name}}</div>
        <div style="margin: 5px 0;display: flex;align-items: center">
          <el-rate v-model="item.score" disabled allow-half show-score></el-rate>
          <div style="flex: 1; text-align: right; color: #1967e3">{{ item.commentNum }}人评论</div>
        </div>
        <div style="margin: 5px 0;align-items: center" class="line3">
          {{item.describe}}
        </div>
      </el-col>
    </el-row>
  </div>
  <div class="card">
    <el-pagination
        v-model:current-page="pages.pageNum"
        v-model:page-size="pages.pageSize"
        :page-sizes="[1, 5, 10, 15]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="data.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
    />
  </div>
</template>

<script setup>
import {reactive,onMounted} from "vue";
import request from "@/utils/request";
const getDetail=(id)=>{
  location.href="/detail?id="+id;

}
const pages=reactive({
  pagesNum:1,
  pageSize:10,
  name:"",
  categoryId:null
})
const selectByCategory=(id)=>{
  pages.categoryId=id;
  getlist();
}
onMounted(()=>{
  getlist();
  getCategory()
})
const data=reactive({
  tableData:[],
  total:null,
  categoryData:[],
  categoryTotal:null
})
const getlist=async ()=>{
  await request.get("/film/searchPage",{
    params:{
      pageNum:pages.pageNum,
      pageSize:pages.pageSize,
      name:pages.name,
      categoryId:pages.categoryId
    }
  }).then(res=>{
    if(res!=null){
      data.tableData=res.data.list;
      data.total=res.data.total;
    }
  })
}
const getCategory=()=>{
  request.get("/category/searchPage",{
    params:{
      pageNum:pages.pageNum,
      pageSize:pages.pageSize,
      name:pages.name,
    }
  }).then(res=>{
    if(res!=null){
      data.categoryData=res.data.list;
      data.categoryTotal=res.data.total;
    }
  })
}
const handleSizeChange=(value)=>{
  pages.pageSize=value;
  getlist();
}
const reset=()=>{
  pages.name="";
  getlist();
}
const handleCurrentChange=(value)=>{
  pages.pageNum=value;
  getlist();
}
</script>

<style scoped>
.film-active {
  background-color: #1967e3;
  color: white;
}
</style>