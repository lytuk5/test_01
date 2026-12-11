/**
 * Lớp đối tượng Product
 * Thuộc tính theo sơ đồ lớp của đề bài:
 * name, price, screen, blackCamera, frontCamera, img, desc, type
 */
class Product {
  constructor(name, price, screen, blackCamera, frontCamera, img, desc, type) {
    this.name = name;
    this.price = price;
    this.screen = screen;
    this.blackCamera = blackCamera;
    this.backCamera = blackCamera;
    this.frontCamera = frontCamera;
    this.img = img;
    this.desc = desc;
    this.type = type;
  }
}
