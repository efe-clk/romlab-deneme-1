#metadata((
  title: "Republic of Makers",
  summary: "Yazılım ve donanımla bir şeyler yapan insanların topluluğu. Projelerimizi, haberlerimizi ve bağlantılarımızı tek bir yerde topluyoruz.",
  template: "home.html",
  translation_key: "home",
))<frontmatter>

#import "@tfw/web:0.1.0": class

// Ana sayfanın "İlkeler" bölümü; şablon bunu kendi bölümünün içine koyar.
#class("principles")[
  + *Yaparak öğren* \ Okumak iyi, yapmak daha iyi. Her proje bir derstir.
  + *Açık kaynak* \ Ürettiğimizi paylaşırız. Kod herkese açıktır.
  + *Kendi sunucun* \ Verimiz bizde kalır. Servislerimizi kendimiz barındırırız.
  + *Sade tut* \ Az ama çalışan, çok ama yarım kalandan iyidir.
]
