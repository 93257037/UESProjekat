package com.example.sss.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CentarDocument {
    private Integer id;
    private String name;
    private String description;
    private String city;
    private String address;
    private Double rating;
    private Date creationDate;
    private List<String> disciplines;
    private String pdfContent; 
    private List<String> imageUrls; 
    private String pdfUrl; 
}
