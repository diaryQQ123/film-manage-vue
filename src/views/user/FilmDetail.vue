<template>

  <div>
    <div style="display: flex;grid-gap: 10px;align-items: flex-start" >

      <div style="flex:1;padding: 5px;width: 0">
        <div class="card" style="margin-bottom: 20px">
          <div style="display: flex;align-items: center">
            <div style="font-weight: bold;font-size: 20px;flex:1">{{data.film.name}}</div>
            <div>
              <el-button type="primary" plain @click="selectComment('短评')">写短评</el-button>
              <el-button type="success" plain @click="selectComment1('长评')">写长评</el-button>
            </div>
          </div>
          <div>
            <el-rate disabled v-model="data.film.score" allow-half show-score/>
          </div>
          <div style="display: flex;grid-gap: 20px;margin-bottom: 20px;margin-left: 20px">
            <el-image style="width: 200px;height:270px;border-radius: 5px;" :src="data.film.cover"/>
            <div style="flex:1;color:#666">
              <div style="margin-bottom: 10px"><strong>导演:</strong>{{data.film.director}}</div>
              <div style="margin-bottom: 10px"><strong>主演:</strong>{{data.film.actors}}</div>
              <div style="margin-bottom: 10px"><strong>类型:</strong>{{data.film.categoryName}}</div>
              <div style="margin-bottom: 10px"><strong>国家:</strong>{{data.film.country}}</div>
              <div style="margin-bottom: 10px"><strong>语言:</strong>{{data.film.language}}</div>
              <div style="margin-bottom: 10px"><strong>上映日期:</strong>{{data.film.date}}</div>
              <div style="margin-bottom: 10px"><strong>片长:</strong>{{data.film.duration}}</div>
              <div style="margin-bottom: 10px"><strong>IMDB:</strong>{{data.film.imdb}}</div>
            </div>
          </div>
          <div style="font-size: 20px;color: #1967e3;margin-bottom: 10px">{{data.film.name}} 的剧情简介</div>
          <div style="color:#666;line-height: 24px;text-align: justify">{{data.film.describe}}</div>
        </div>
        <div class="card" style="padding: 20px;margin-bottom: 20px">
          <div style="font-size: 20px;color: #239113;margin-bottom: 10px">{{data.film.name}} 的短评</div>
          <div v-for="item in shortCommentList" :key="item.id" style="border-bottom: 1px solid #eee;margin-bottom: 20px">
            <div style="display: flex;align-items: center;margin-bottom: 5px">
              <span>{{item.userName}}</span>
              <el-rate v-model="item.score" allow-half show-score disabled></el-rate>
              <div style="color:#666;margin-left: 10px" >{{item.time}}</div>
            </div>
            <div style="line-height: 24px;color:#666;margin:10px 0">{{item.comment}}</div>
          </div>
          <div class="card">
            <el-pagination
                v-model:current-page="pages.pageNum"
                v-model:page-size="pages.pageSize"
                :page-sizes="[1, 5, 10, 15]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="shortTotal"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
            />
          </div>
        </div>
        <div class="card" style="padding: 20px">
          <div style="font-size: 20px;color: #239113;margin-bottom: 10px">{{data.film.name}} 的长评</div>
          <div v-for="item in longCommentList" :key="item.id" style="border-bottom: 1px solid #eee;margin-bottom: 20px">
            <div style="display: flex;align-items: center;margin-bottom: 5px">
              <span>{{item.userName}}</span>
              <el-rate v-model="item.score" allow-half show-score disabled></el-rate>
              <div style="color:#666;margin-left:10px" >{{item.time}}</div>
            </div>
            <div style="line-height:18px;color:#666;margin:10px 0" class="line3" v-html="item.comment"></div>
            <div style="margin: 10px 0;color:#91eae4;cursor: pointer" @click="longComment(item.comment)">查看更多...</div>
          </div>
          <div class="card">
            <el-pagination
                v-model:current-page="pages1.pageNum"
                v-model:page-size="pages1.pageSize"
                :page-sizes="[1, 5, 10, 15]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="longTotal"
                @size-change="handleSizeChange1"
                @current-change="handleCurrentChange1"
            />
          </div>
        </div>
      </div>
      <div style="width: 300px;padding: 20px" class="card">
        <div style="font-size: 20px;margin-bottom: 20px">推荐电影</div>
        <div style="margin-bottom: 20px;cursor: pointer" v-for="item in data.filmList" :key="item.id" @click="goDetail(item.id)">
            <el-image :src="item.cover" style="width: 100%"/>
            <div>{{item.name}}</div>
            <div>
              <el-rate disabled allow-half show-score v-model="item.score"/>
            </div>
        </div>
      </div>
    </div>
    <el-dialog v-model="centerDialogVisible" title="新增" width="500" center @close="handClose">
      <el-form :model="CommentForm" label-width="80px" :rules="rules"  ref="commentRef" v-if="CommentForm.type==='短评'">
        <el-form-item label="评分" prop="score">
          <el-rate v-model="CommentForm.score" allow-half show-score/>
        </el-form-item>
        <el-form-item label="内容" prop="comment">
          <el-input style="width: 300px" v-model="CommentForm.comment" type="textarea" rows="5"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="centerDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submit">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="centerDialogVisible1" title="新增" width="1000" center @close="handClose" :top="'50px'">
      <el-form :model="CommentForm" label-width="80px" ref="commentRef" :rules="rules" v-if="CommentForm.type==='长评'">
        <el-form-item label="评分" prop="score">
          <el-rate v-model="CommentForm.score" allow-half show-score/>
        </el-form-item>
        <el-form-item label="项目介绍" prop="comment">
          <div style="border: 1px solid #ccc; width: 100%">
            <Toolbar
                style="border-bottom: 1px solid #ccc"
                :editor="editorRef"
                :mode="mode"
            />
            <Editor
                style="height: 500px; overflow-y: hidden;"
                v-model="CommentForm.comment"
                :mode="mode"
                :defaultConfig="editorConfig"
                @onCreated="handleCreated"
            />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="centerDialogVisible1 = false">取消</el-button>
          <el-button type="primary" @click="submit">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="longCommentVisible" title="长评" width="1000" :top="'50px'" >
      <div style="line-height: 24px">
        <div class="longComment" v-html="showComment"></div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="longCommentVisible=false">
            关闭
          </el-button>
        </div>
      </template>
    </el-dialog>

  </div>

</template>

<script setup>
import router from "@/router";
import {reactive,onMounted,ref,nextTick} from "vue";
import request from "@/utils/request";
import {ElMessage} from "element-plus";
import '@wangeditor/editor/dist/css/style.css' // 引入 css
import {onBeforeUnmount, shallowRef} from "vue";
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
/* wangEditor5 初始化开始 */
const baseUrl = import.meta.env.VITE_BASE_URL
const editorRef = shallowRef()  // 编辑器实例，必须用 shallowRef
const mode = 'default'
const editorConfig = { MENU_CONF: {} }
// 图片上传配置
editorConfig.MENU_CONF['uploadImage'] = {
  server: baseUrl + '/files/wang/upload',  // 服务端图片上传接口
  fieldName: 'file'  // 服务端图片上传接口参数
}
// 组件销毁时，也及时销毁编辑器，否则可能会造成内存泄漏
onBeforeUnmount(() => {
  const editor = editorRef.value
  if (editor == null) return
  editor.destroy()
})
// 记录 editor 实例，重要！
const handleCreated = (editor) => {
  editorRef.value = editor
}
/* wangEditor5 初始化结束 */
const showComment=ref()
const longCommentVisible=ref(false)
const longComment=(comment)=>{
  longCommentVisible.value=true
  showComment.value=comment
}
const data=reactive({
  filmId:router.currentRoute.value.query.id,
  film:{},
  filmList:[]
})
const rules=reactive({
  score:[{required:true,message:"评分不能为空",trigger:"blur"}],
  comment:[{required:true,message:"评论不能为空",trigger:"blur"}]
})
const commentRef=ref()
const submit=()=>{
  nextTick(()=>{
    commentRef.value.validate((valid,fields)=>{
      if(valid){
        request.post("/comment/add",CommentForm).then(res=>{
          if(res!=null){
            ElMessage.success("新增成功");
            if(CommentForm.type==='短评'){
              centerDialogVisible.value=false;
              showShortComment()
            }else{
              centerDialogVisible1.value=false;
              showLongComment()
            }
          }else{
            ElMessage.success("服务器错误")
          }
        })
      }else{
        const invalidProps = Object.keys(fields);
        // 拼接错误提示（例如："请完善以下字段：content, rating"）
        ElMessage.error(`请完善以下字段：${invalidProps.join(', ')}`);
      }
    })
  })
}
const user=reactive({
  data1: JSON.parse(localStorage.getItem('system-user') || '{}')
})
onMounted(()=>{
  showShortComment();
  showLongComment();
})
const shortCommentList=ref()
const pages=reactive({
  pageSize:5,
  pageNum:1
})
const pages1=reactive({
  pageSize:5,
  pageNum:1
})
const handleSizeChange=(value)=>{
    pages.pageSize=value;
    showShortComment()
}

const handleCurrentChange=(value)=>{
    pages.pageNum=value;
    showShortComment()
}
const handleSizeChange1=(value)=>{
  pages1.pageSize=value;
  showLongComment()
}

const handleCurrentChange1=(value)=>{
  pages1.pageNum=value;
  showLongComment()
}
const shortTotal=ref(null)
const showShortComment=()=>{
  request.get("/comment/searchPage",{
    params:{
      type:"短评",
      filmId:data.filmId,
      pageSize:pages.pageSize,
      pageNum:pages.pageNum
    }
  }).then(res=>{
    if(res!=null){
      shortCommentList.value=res.data.list.slice(0,10);
      shortTotal.value=res.data.total
    }
  })
}
const CommentForm=reactive({
  score:0,
  comment:"",
  filmId:data.filmId,
  userId:user.data1.id,
  type:""
})
const showLongComment=()=>{
  request.get("/comment/searchPage",{
    params:{
      type:"长评",
      filmId:data.filmId,
      pageSize:pages1.pageSize,
      pageNum:pages1.pageNum
    }
  }).then(res=>{
    if(res!=null){
      longCommentList.value=res.data.list.slice(0,10);
      longTotal.value=res.data.total
    }
  })
}
const longCommentList=ref();
const longTotal=ref(null)

const handClose=()=>{
  if(commentRef.value!=null){
    nextTick(()=>{
      commentRef.value.resetFields()
    })
  }
}
const centerDialogVisible=ref(false)
const selectComment=(type)=>{
  centerDialogVisible.value=true;
  CommentForm.type=type;
  CommentForm.comment="";
  CommentForm.score=null
}
const centerDialogVisible1=ref(false)
const selectComment1=(type)=>{
  centerDialogVisible1.value=true;
  CommentForm.type=type;
  CommentForm.comment="";
  CommentForm.score=null
}
const goDetail=(id)=>{
  location.href="/detail?id="+id;
  getData();
}
const getData=()=>{
  request.get("/film/selectById/"+data.filmId).then(res=>{
    data.film=res.data
  })
  request.get("/film/selectRecommend/"+data.filmId).then(res=>{
    data.filmList=res.data;
  })
}

onMounted(()=>{
  getData()
})
</script>
<style>
.longComment img{
  width: 100% !important;
}
.line3 img {
  /* 固定宽高 */
  width: 200px;    /* 自定义宽度，如200px */
  height: 150px;   /* 自定义高度，如150px */
  /* 可选：避免图片拉伸变形（推荐加） */
  object-fit: cover;  /* 按比例裁剪，填满容器（不拉伸） */
  /* 或 object-fit: contain; 按比例缩放，完整显示图片（可能留空白） */
  border: none;    /* 清除默认边框（可选） */
  margin: 5px 0;   /* 上下留间距，避免图片贴紧文字（可选） */
}
</style>