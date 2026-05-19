package com.nhom7.skincare.nhom7dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class Nhom7OrderDetailRequestDTO {
    private Long productId;
    private Integer quantity;
    private BigDecimal price;
}